import Parser from 'rss-parser'
import { fetch } from 'fetch-opengraph'
import { saveChapters, loadSavedChapters, loadWebhooks, loadSeries, loadTemplates } from './fileUtils.js'
import { slugify, replaceTags, replaceTagsFromJson } from './stringUtils.js'
import nodefetch from 'node-fetch'

import { addLog } from './logger.js'
const parser = new Parser();
const processedUrls = new Set()

// Function to send Discord notification
export const sendDiscordNotification = async (webhookUrl,groupName, chapter, seriesRoleId) => {
  try {
    const templatesInt = await loadTemplates()
   const templates=templatesInt[groupName]
   const notificationTemplate=templates[0].notification

    // Create Discord embed
    const embed = {
      title: replaceTagsFromJson(notificationTemplate.title, chapter),
      description: replaceTagsFromJson(notificationTemplate.description, chapter),
      color: parseInt(notificationTemplate.color.split("#")[1], 16),
      url: chapter.url,
      image: {
        url: chapter.image || '' // Resmi ekle, eğer varsa
      },
      author: {
        name: replaceTagsFromJson(notificationTemplate.authorName, chapter),
        url: replaceTagsFromJson(notificationTemplate.authorUrl, chapter),
        icon_url: notificationTemplate.authorIcon
      },
      footer: {
        text: replaceTagsFromJson(notificationTemplate.footerText, chapter),
        icon_url: notificationTemplate.footerIcon
      }
    }

    if (chapter.image) {
      embed.image = { url: chapter.image }
    }

    const content = replaceTags(`<@&{key}> ${seriesRoleId }`, notificationTemplate.generalMention.key)

    const response = await nodefetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        embeds: [embed],
      }),
    })

    if (!response.ok) {
      throw new Error(`Discord API returned ${response.status}`)
    }

    addLog(`Notification sent for ${chapter.title}`, "success")
    return true
  } catch (error) {
    addLog('Error sending Discord notification:' + error, "error")
    return false
  }
}

// Function to update status message
export const updateStatusMessage = async (webhookUrl,groupName, messageId, uptime) => {
  try {
    const templatesInt = await loadTemplates()
   const templates=templatesInt[groupName]
   const notificationTem=templates[0].notification
    const statusTemplate = templates[0].status
   
    const embed = {
      title: replaceTagsFromJson(statusTemplate.title, statusTemplate),
      description: replaceTags(statusTemplate.description, uptime),
      url:statusTemplate.url,
      color: parseInt(statusTemplate.color.split("#")[1], 16),
      author: {
        name: replaceTagsFromJson(notificationTem.authorName, statusTemplate),
        url: replaceTagsFromJson(notificationTem.authorUrl, statusTemplate),
        icon_url: notificationTem.authorIcon
      },
      footer: {
        text: replaceTagsFromJson(notificationTem.footerText, statusTemplate),
        icon_url: notificationTem.footerIcon
      }
    }

    const response = await nodefetch(`${webhookUrl}/messages/${messageId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        embeds: [embed],
      }),
    })

    if (!response.ok) {
      throw new Error(`Discord API returned ${response.status}`)
    }

    return true
  } catch (error) {
    addLog('Error updating status message:' + error, "error")
    return false
  }
}


export const processFeed = async (feedUrl) => {
  try {
    const feed = await parser.parseURL(feedUrl);
    //
    // Her bir haberin detayına giderek resmi al
    const chapters = await Promise.all(feed.items.map(async (item, index) => {

      let data;
      data = await fetch(item.link);

      return {
        title: item.title,
        serieName: item.title.split("Bölüm")[0] || 'Unknown',
        description: item.content || "",
        url: item.link,
        date: new Date(item.pubDate), // Date objesine çevir
        image: data.image
      };
    }));

    // Tarihe göre sıralama (en yeni en üstte olacak şekilde)
    chapters.sort((a, b) => b.date - a.date);

    return chapters;
  } catch (error) {
    addLog('Error processing feed:' + error, "error");
    return [];
  }
};




export const checkForNewChapters = async (timesyc) => {
  try {
    const webhooksData = await loadWebhooks();
    const seriesData = await loadSeries();
    let newChapters = [];

    for (const group of webhooksData.webhooks) {
      for (const groupName in group) {
        for (const webhook of group[groupName]) {
          if(webhook.isEnable){
          let webhookName = Object.keys(group)[0]
          let series = seriesData.filter(item => item.groupName === webhookName);
          let savedChapters = await loadSavedChapters(webhookName);

          if (webhook.Feedurl) {
            addLog(`${webhookName} Processing feed: : ${webhook.Feedurl}`, "info");
            const feedChapters = await processFeed(webhook.Feedurl);

            // **Aynı bölümü tekrar işlemesini önlemek için filtreleme**
            const uniqueNewChapters = feedChapters.filter(newChapter =>
              !savedChapters.some(savedChapter => savedChapter.url === newChapter.url) &&
              !processedUrls.has(newChapter.url) // Daha önce işlenmişse ekleme
            );

            if (uniqueNewChapters.length > 0) {
              const updatedChapters = [...uniqueNewChapters, ...savedChapters];
              await saveChapters(webhookName, updatedChapters);
              addLog(`✔ ${webhookName} Saved ${uniqueNewChapters.length} new chapters`, "success");
            }

            for (const chapter of uniqueNewChapters) {
              const seriesRoleId = series.find(item =>item.name.trim().toLowerCase() === chapter.serieName.trim().toLowerCase())?.roleId ?? "";
           
              //const seriesRoleId = series[chapter.serieName];
              if (webhook.NotifiWebhook?.url) {
                await sendDiscordNotification(webhook.NotifiWebhook.url, groupName,chapter, seriesRoleId);
              }

              // **Bölüm işlendi olarak işaretleniyor**
              processedUrls.add(chapter.url);
            }

            // **Durum mesajını güncelle**
            if (webhook.StatusWebhook?.url && webhook.StatusWebhook?.messageId) {
              await updateStatusMessage(webhook.StatusWebhook.url,groupName, webhook.StatusWebhook.messageId, timesyc);
            }

            newChapters = [...newChapters, ...uniqueNewChapters];
          }
        }
      }
      }
    }
  } catch (error) {
    addLog('Error checking for new chapters:' + error, "error");
  }
};
